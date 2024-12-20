import { createReducer, on } from '@ngrx/store';
import {
    loadCategories,
    loadCategoriesSuccess,
    loadCategoriesFailure,
} from './category.actions';
import { Category } from 'app/core/category/category.types';

// Définition de l'état initial
export interface CategoryState {
    categories: Category[];
    error: string | null;
    loading: boolean;
}

export const initialState: CategoryState = {
    categories: [],
    error: null,
    loading: false,
};

// Création du reducer
export const categoryReducer = createReducer(
    initialState,
    on(loadCategories, (state) => ({
        ...state,
        loading: true,
        error: null,
    })),
    on(loadCategoriesSuccess, (state, { categories }) => ({
        ...state,
        loading: false,
        categories: categories,
        error: null,
    })),
    on(loadCategoriesFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error: error,
    }))
);
