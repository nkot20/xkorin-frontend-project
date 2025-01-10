import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
    loadCategories,
    loadCategoriesSuccess,
    loadCategoriesFailure,
} from './category.actions';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { CategoryService } from 'app/core/category/category.service';

@Injectable()
export class CategoryEffects {
    constructor(
        private readonly actions$: Actions,
        private readonly categoryService: CategoryService
    ) {}

    loadCategories$ = createEffect(() =>
        this.actions$.pipe(
            ofType(loadCategories),
            mergeMap(({ isoCode }) =>
                this.categoryService.getCategoriesByLanguage(isoCode).pipe(
                    map((categories) => loadCategoriesSuccess({ categories })),
                    catchError((error) => of(loadCategoriesFailure({ error })))
                )
            )
        )
    );
}
