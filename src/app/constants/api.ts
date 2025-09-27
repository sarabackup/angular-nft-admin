export const API = {
    // base_url: "http://52.44.165.185:5100",
    base_url: "http://localhost:5100",
    user_login: "/user/login",
    user_list: "/user/adminlist",
    user_create: "/user/createuser",
    user_profile: "/user/profile",
    user_update: "/user/updateuser",
    activity_list: "/item/history", // activity list api
    item_list: "/item/list", // item list api
    category_list : "/category/fulllist", // category list api
    category_detail : "/category/detail", // category detail list api
    category_create : "/category/add", // category add api
    category_update : "/category/edit", // category edit api
    category_delete : "/category/delete", // category delete api
    offer_list: "/item/offers",
    option_set: "/settings/setoptions",
    option_get: "/settings/getoptions",
    collection_list:"/collection/fulllist",
    collection_view:"/collection/detail",
    item_child_list: "/item/child-list",

    collection_add: "/collection/add",
    collection_update: "/collection/update",
    collection_generateabi: "/collection/generateabi",

    item_add: "/item/add",
    item_update: "/item/update",
    item_publish: "/item/publish",
    item_update_status: "/item/update-status",
    item_token_info: "/item/token-info",
    item_mints: "/item/sell",
    item_update_offer: "/item/offer-update",
    mint_item: "/item/mint"
}
