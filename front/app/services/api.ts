'use client'

import axios from "@/node_modules/axios/index";
import { store } from "../redux/store";
import { logout } from "../redux/slices/authSlice";
import { limparAlunos } from "../redux/slices/alunosSlice";

const api = axios.create({
    baseURL:'http://localhost:8080'
});

api.interceptors.request.use(
    (config) =>{
        const token = store.getState().auth.token;

        if(token){
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const cabecalho = error.config?.headers;
        const tokenDaRequisicao = cabecalho?.get?.("Authorization") ??
            cabecalho?.Authorization ?? cabecalho?.authorization;
        const tokenAtual = store.getState().auth.token;

        // Uma resposta 401 atrasada da sessao anterior nao pode deslogar o novo usuario.
        if(error.response?.status === 401 && tokenAtual &&
           tokenDaRequisicao === `Bearer ${tokenAtual}`){
            store.dispatch(limparAlunos());
            store.dispatch(logout());
        }

        return Promise.reject(error);
    }
);

export default api;
