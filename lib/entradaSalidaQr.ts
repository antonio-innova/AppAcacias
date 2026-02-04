import crypto from 'crypto';

function base64UrlEncode(buffer: Buffer) {
    return buffer
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/g, '');
}

function signHmacSha256Base64Url(secret: string, payload: string) {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(payload);
    return base64UrlEncode(hmac.digest());
}

export interface EntradaSalidaQrConfig {
    colegioId: string;
    rotationSeconds: number;
    secret: string;
}

export interface EntradaSalidaQrTokenInfo {
    token: string;
    colegioId: string;
    rotationSeconds: number;
    step: number;
    issuedAtIso: string;
    expiresAtIso: string;
}

export interface VerifyEntradaSalidaQrResult {
    ok: boolean;
    error?: string;
    info?: EntradaSalidaQrTokenInfo;
}

function getNowSeconds(nowMs?: number) {
    return Math.floor((nowMs ?? Date.now()) / 1000);
}

function getStep(nowSeconds: number, rotationSeconds: number) {
    return Math.floor(nowSeconds / rotationSeconds);
}

function buildPayload(colegioId: string, rotationSeconds: number, step: number) {
    // Mantener corto y estable para firmar
    return `ES1|${colegioId}|${rotationSeconds}|${step}`;
}

export function generateEntradaSalidaQrToken(config: EntradaSalidaQrConfig, nowMs?: number): EntradaSalidaQrTokenInfo {
    const nowSeconds = getNowSeconds(nowMs);
    const step = getStep(nowSeconds, config.rotationSeconds);
    const payload = buildPayload(config.colegioId, config.rotationSeconds, step);
    const sig = signHmacSha256Base64Url(config.secret, payload);

    const issuedAtMs = step * config.rotationSeconds * 1000;
    const expiresAtMs = (step + 1) * config.rotationSeconds * 1000;

    return {
        token: `ES1.${config.colegioId}.${config.rotationSeconds}.${step}.${sig}`,
        colegioId: config.colegioId,
        rotationSeconds: config.rotationSeconds,
        step,
        issuedAtIso: new Date(issuedAtMs).toISOString(),
        expiresAtIso: new Date(expiresAtMs).toISOString(),
    };
}

export function verifyEntradaSalidaQrToken(
    token: string,
    config: EntradaSalidaQrConfig,
    nowMs?: number,
    allowedStepDrift = 1
): VerifyEntradaSalidaQrResult {
    if (!token || typeof token !== 'string') return { ok: false, error: 'Token vacío' };

    const parts = token.split('.');
    if (parts.length !== 5) return { ok: false, error: 'Formato de QR inválido' };

    const [prefix, colegioId, rotationSecondsRaw, stepRaw, sig] = parts;
    if (prefix !== 'ES1') return { ok: false, error: 'Prefijo de QR inválido' };

    const rotationSeconds = Number(rotationSecondsRaw);
    const step = Number(stepRaw);

    if (!Number.isFinite(rotationSeconds) || rotationSeconds <= 0) return { ok: false, error: 'Rotación inválida' };
    if (!Number.isFinite(step) || step < 0) return { ok: false, error: 'Paso inválido' };

    // Enforce colegio y rotación esperados (si cambian, se considera inválido)
    if (colegioId !== config.colegioId) return { ok: false, error: 'QR no pertenece a este colegio' };
    if (rotationSeconds !== config.rotationSeconds) return { ok: false, error: 'Rotación no coincide' };

    const payload = buildPayload(colegioId, rotationSeconds, step);
    const expectedSig = signHmacSha256Base64Url(config.secret, payload);
    if (sig !== expectedSig) return { ok: false, error: 'Firma inválida' };

    const nowSeconds = getNowSeconds(nowMs);
    const currentStep = getStep(nowSeconds, rotationSeconds);
    if (Math.abs(step - currentStep) > allowedStepDrift) return { ok: false, error: 'QR expirado' };

    const issuedAtMs = step * rotationSeconds * 1000;
    const expiresAtMs = (step + 1) * rotationSeconds * 1000;

    return {
        ok: true,
        info: {
            token,
            colegioId,
            rotationSeconds,
            step,
            issuedAtIso: new Date(issuedAtMs).toISOString(),
            expiresAtIso: new Date(expiresAtMs).toISOString(),
        },
    };
}

