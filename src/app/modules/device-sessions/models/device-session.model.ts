
export class DeviceSession {
    id: number;
    deviceId: string;
    deviceName: string;
    plataforma?: string;
    ultimoAcesso: Date;
    ativo: boolean;
    dataDesativacao?: Date;
    userAgent?: string;
    os?: string;
    browser?: string;
    deviceType?: string;
    language?: string;
    screenSize?: { width: number, height: number };
}
