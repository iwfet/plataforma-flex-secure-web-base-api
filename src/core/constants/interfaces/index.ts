
export interface ErrorSendEmail {
  subject: string;
  message: string;
}

export type AppMailForm = {
  from?: string;
  to: string;
  subject: string;
  template: string;
  params?: object;
};

export interface SimpleAlertPayload {
  subject: string;
  text: string;
}

export interface EndpointPermitidoResult {
    endpoint: string;
}

export interface EndpointPermitidoResult {
    endpoint: string;
}
export interface IdResult {
    id: number;
}
export interface DispositivoAtivoResult {
    ativo: boolean;
}
