import { Aluno } from "@/app/types/aluno";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { login, logout, setToken } from "./authSlice";

interface AlunosState {
  lista: Aluno[];
}

const initialState: AlunosState = {
  lista: [],
};

const alunosSlice = createSlice({
  name: "alunos",
  initialState,
  reducers: {
    setAlunos: (state, action: PayloadAction<Aluno[]>) => {
      state.lista = action.payload;
    },

    limparAlunos: (state) => {
      state.lista = [];
    },
  },
  extraReducers: (builder) => {
    // Dados da academia anterior nao podem permanecer no Redux ao trocar de conta ou encerrar a sessao.
    builder
      .addCase(setToken, (state) => {
        state.lista = [];
      })
      .addCase(login, (state) => {
        state.lista = [];
      })
      .addCase(logout, (state) => {
        state.lista = [];
      });
  },
});

export const { setAlunos, limparAlunos } = alunosSlice.actions;
export default alunosSlice.reducer;
