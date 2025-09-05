import {AuthModule} from "@app/auth/auth.module";
import {Module} from "@nestjs/common";
import TasksModule from "@app/modules/tasks/tasks.module";
import {ErrorsModule} from "@app/modules/errors/errors.module";
import {DeviceSessionsModule} from "@app/modules/device-sessions/device-sessions.module";
import {EndpointTelasModule} from "@app/modules/endpoint-telas/endpoint-telas.module";
import {PapeisModule} from "@app/modules/papeis/papeis.module";
import {PapelPermissaoTelaModule} from "@app/modules/papel-permissao-tela/papel-permissao-tela.module";
import {PasswordResetModule} from "@app/modules/password-reset/password-reset.module";
import {RefreshTokensModule} from "@app/modules/refresh-tokens/refresh-tokens.module";
import {TelasModule} from "@app/modules/telas/telas.module";
import {UsuarioPapelModule} from "@app/modules/usuario-papel/usuario-papel.module";
import {UsuariosModule} from "@app/modules/usuarios/usuarios.module";

@Module({
    imports: [
        AuthModule,
        TasksModule,
        ErrorsModule,
        DeviceSessionsModule,
        EndpointTelasModule,
        PapeisModule,
        PapelPermissaoTelaModule,
        PasswordResetModule,
        RefreshTokensModule,
        TelasModule,
        UsuarioPapelModule,
        UsuariosModule
    ],
})
export class ModulesModule {}
