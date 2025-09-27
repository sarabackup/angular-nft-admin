import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CollectionlistComponent } from './collectionlist/collectionlist.component';
import {ViewCollectionComponent} from './view-collection/view-collection.component';
import { AddcollectionComponent } from './addcollection/addcollection.component';
const routes: Routes = [
  {
    path: '',
    component: CollectionlistComponent,
    data: {
      title: 'Collections'
    }
  },
  {
    path: 'add',
    component: AddcollectionComponent
  },
  {
    path: 'edit/:id',
    component: AddcollectionComponent
  },
  {
    path: 'view/:id',
    component: ViewCollectionComponent,
    data: {
      title: 'View Collections'
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CollectionRoutingModule {}
