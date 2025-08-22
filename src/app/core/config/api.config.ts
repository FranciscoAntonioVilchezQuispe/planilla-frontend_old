import { environment } from "../../../environments/environment";

export const API_CONFIG = {
  baseUrl: environment.apiUrl,
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      roles: '/auth/roles'
    },
    cargo: {
      list: '/cargos/listar',
      getById: '/cargos/obtenerById',
      create: '/cargos/Insertar',
      update: '/cargos/Update',
      changeStatus: '/cargos/cambiarEstado'
    }
  },
  timeout: 30000
};