/*
Project : Cryptotrades
FileName :  itemview.component.ts
Author : LinkWell
File Created : 21/07/2021
CopyRights : LinkWell
Purpose : This is the file which used to show the detail view of list
*/
import { Component, OnInit, ViewChild } from '@angular/core';
import { config } from 'src/app/constants/config';
import { Router, ActivatedRoute } from '@angular/router';
import { ItemService } from 'src/app/services/item.service';
import { FormGroup, FormControl } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { UserService } from 'src/app/services/user.service';
@Component({
  selector: 'app-itemview',
  templateUrl: './itemview.component.html',
  styleUrls: ['./itemview.component.css']
})
export class ItemviewComponent implements OnInit {
  @ViewChild('priceModal') public priceModal: ModalDirective;
  mediaBase: string = config.media_path;
  itemMediaBase: string = config.media_path + '/images/item/thumb/';
  currentItemID: any;
  itemInfo: any = null;
  itemInfoChild: any = [];
  subscription: any;
  page: number = 1
  isApiLoading: boolean = false
  totalDocs: any = 0;
  limit: any = 15;
  hasNextPage: boolean = false;
  searchInput: string = ""
  selectedFilter: string = "";
  loading: boolean = true;

  priceItemInfo: any;
  onlyFixedPrice: boolean = false
  fixedOfferInput: boolean = true;
  fixedPriceInput: any = "";
  offerActive: boolean = true;
  range: FormGroup;
  StartDate: any;
  buttonTxt: any = 'Sell';
  tokenInformation: any;
  tokenNumber: number = 0;
  is_expire: boolean = false;
  display_has_offer: boolean = false;
  spinner: boolean = false;
  currentUser: any;
  is_owner: boolean = false;
  mintResponse: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private userService: UserService,
    private itemService: ItemService,
  ) {
    this.priceModal = this.subscription;
    this.range = new FormGroup({
      start: new FormControl(),
      end: new FormControl(),
    });
    this.currentUser = this.userService.getUser()
  }

  ngOnInit(): void {
    this.subscription = this.route.params.subscribe(params => {
      this.currentItemID = params.id;
      this.getItemInfo()
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
  }

  /*
  * This is the function which used to get item info
  */
  getItemInfo() {
    this.itemService.viewItem({ item_id: this.currentItemID }).subscribe(result => {
      this.itemInfo = result.data.docs[0];
      if (this.currentUser != null) {
        this.is_owner = (this.currentUser.user_id == this.itemInfo.current_owner._id) ? true : false
      }
      if (this.itemInfo.has_offer) {
        this.display_has_offer = true;
        this.fixedOfferInput = true;
        this.offerActive = true;
        this.fixedPriceInput = this.itemInfo.offer_price;
        if (this.itemInfo.offer_date != '' && this.itemInfo.offer_end_date != '') {
          let offer_time = Date.parse(this.itemInfo.offer_end_date);
          let currentTime = Date.now()
          if (offer_time < currentTime) {
            this.is_expire = true
          }

          this.range = new FormGroup({
            start: new FormControl(new Date(this.itemInfo.offer_date)),
            end: new FormControl(new Date(this.itemInfo.offer_end_date))
          });
        } else {
          this.range = new FormGroup({
            start: new FormControl(),
            end: new FormControl()
          });
        }

      } else if (this.itemInfo.price > 0 && this.itemInfo.status == 'active') {
        this.display_has_offer = false;
        this.fixedOfferInput = false;
        this.offerActive = false;
        this.fixedPriceInput = this.itemInfo.price;
      }
      if (typeof this.itemInfo.copies !== undefined && this.itemInfo.copies > 1) {
        this.getItemChild();
      }
    })
  }

  /*
  * This is the function which used to get child item info
  */
  getItemChild() {
    this.isApiLoading = true;
    this.loading = true
    var params = {
      page: this.page,
      item_id: this.currentItemID
    }

    this.itemService.viewChildItem(params).subscribe(result => {
      this.isApiLoading = false;
      if (result.status == true) {
        this.itemInfoChild = result.tempArray
        if (result.data.totalDocs > (result.data.offset + result.tempArray.length)) {
          this.hasNextPage = true;
        } else {
          this.hasNextPage = false;
        }
      } else {
        this.hasNextPage = false;
      }
      this.loading = false;
    })
  }

  /*
  * Load next page data
  */
  nextPage = () => {
    this.page = this.page + 1;
    this.getItemChild();
  }

  /*
  * Load previous page data
  */
  prevPage = () => {
    this.page = this.page - 1;
    this.getItemChild();
  }

  /*
  * This is the function which used to redirect the item list 
  */
  redirectTo(uri: string) {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
      this.router.navigate([uri]));
  }

  /*
  * This is the function which used to redirect the item list 
  */
  redirectToitem(id: any) {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
      this.router.navigate(['/items/view/' + id]));
  }

  /**
  * This is the function which used to change the item price and offer price
  */
  onChange(e: any) {
    this.offerActive = true;
    this.fixedOfferInput = true;
    if (!e.currentTarget.checked) {
      this.offerActive = false;
      this.fixedOfferInput = false;
    }
  }

  /**
  * This is the function which used to get token number
  */
  getTokennumber() {
    this.spinner = true;
    let that = this;
    this.itemService.tokenInformation().subscribe(result => {
      this.tokenInformation = result;
      if (this.tokenInformation.status) {
        that.mintItem(this.tokenInformation.token);
      } else {
        that.spinner = false;
        that.snackBar.open(this.tokenInformation.message, "", { duration: 2000 });
      }
    });
  }

  /**
 * This is the function which used to mint using metamask
 */
  mintItem(tokenid: any) {
    this.spinner = true;
    var params = {
      token_id: tokenid,
      copies: this.itemInfo.copies
    }
    this.itemService.mintItem(params).subscribe(result => {
      this.mintResponse = result;
      if (this.mintResponse.status) {
        this.parseTokenResult(this.mintResponse.data);
      } else {
        this.spinner = false;
        this.snackBar.open(this.mintResponse.message, "", { duration: 2000 });
      }
    });
  }

  /**
 * This is the function which used to track for token id on loop
 */
  parseTokenResult = (transaction_hash: any) => {
    let params = {
      token_id: this.tokenNumber,
      transaction_hash: transaction_hash,
      item_id: this.currentItemID,
      collection_id: this.itemInfo.collection_id._id
    };
    this.itemService.updateItemMint(params).subscribe(result => {
      this.showPriceModal(this.itemInfo);
    });
  }

  showPriceModal = (item: any) => {
    this.priceItemInfo = item;
    if (this.priceItemInfo.is_copies && !this.priceItemInfo.parent_id) {
      this.onlyFixedPrice = true
    } else {
      this.onlyFixedPrice = this.priceItemInfo.parent_id ? true : false
    }
    this.priceModal.show();
  }

  hidePriceModal = () => {
    this.priceItemInfo = null;
    this.priceModal.hide();
  }

  /**
   * This is the function which used to add new offer with validation
   */
  updatePriceAction = () => {
    if (this.fixedOfferInput) {
      if (isNaN(this.fixedPriceInput)) {
        this.snackBar.open("Min bid price should be numeric", "", { duration: 2000 });
      } else if (this.fixedPriceInput == 0) {
        this.snackBar.open("Min bid price should be greater than zero", "", { duration: 2000 });
      } else if (this.range.value.start == null && this.range.value.end == null) {
        this.snackBar.open("Offer field is required", "", { duration: 2000 });
      } else {
        this.savePrice();
      }
    } else if (!this.fixedOfferInput) {
      if (!this.fixedOfferInput) {
        if (isNaN(this.fixedPriceInput)) {
          this.snackBar.open("Price should be numeric", "", { duration: 2000 });
        } else if (this.fixedPriceInput == 0) {
          this.snackBar.open("Price should be greater than zero", "", { duration: 2000 });
        } else {
          this.savePrice();
        }
      }
    }
  }

  savePrice() {
    this.spinner = true;
    var params;
    var value = 0;
    var startDate = new DatePipe('en-US').transform(this.range.value.start, 'yyyy-MM-dd HH:mm:ss');
    var endDate = new DatePipe('en-US').transform(this.range.value.end, 'yyyy-MM-dd HH:mm:ss');
    if (this.fixedOfferInput) {
      value = 1;
      params = {
        item_id: this.priceItemInfo._id,
        has_offer: value,
        offer_price: this.fixedPriceInput,
        offer_date: startDate,
        offer_end_date: endDate
      }
    } else {
      params = {
        item_id: this.priceItemInfo._id,
        has_offer: value,
        price: this.fixedPriceInput
      }
    }
    this.itemService.updateOfferItem(params).subscribe(result => {
      this.spinner = false;
      if (result.status == true) {
        this.priceItemInfo = null
        this.priceModal.hide();
        this.redirectToitem(this.currentItemID);
      }
      this.snackBar.open(result.message, "", { duration: 2000 });
    })
  }
}
