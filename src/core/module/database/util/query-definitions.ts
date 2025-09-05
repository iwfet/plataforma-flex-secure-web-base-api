import {DispositivoAtivoResult, EndpointPermitidoResult, IdResult} from "@core/constants/interfaces";
import {TelaPermitidaDto} from "@app/modules/telas/dtos/tela-permitida.dto";

export interface QueryMap {
    'auth.getPermittedEndpoints': {
        params: { usuarioId: number };
        return: EndpointPermitidoResult;
    };
    'auth.getPermissoesByUsuarioAtivas': {
        params: { usuarioId: number };
        return: IdResult;
    };
    'auth.getAllActiveTelas': {
        params: void;
        return: TelaPermitidaDto;
    };
    'auth.getPermissoesByUsuarioAtivasCompletas': {
        params: { usuarioId: number };
        return: TelaPermitidaDto;
    };
    'auth.verificarDispositivoAtivo': {
        params: { deviceId: string };
        return: DispositivoAtivoResult;
    };
    'auth.getAllActiveTelaIds':{
        params: void;
        return: TelaPermitidaDto;
    }

}

// Tipo auxiliar para garantir que só nomes válidos do mapa sejam usados
export type QueryKey = keyof QueryMap;