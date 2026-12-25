import {apiClient} from "@/fa/api/config";
import {ApiResponseType, MenuType} from "@/types";

export async function getMenusApiCall() : Promise<ApiResponseType<MenuType>> {
    return await apiClient.get('/menus',{
        params:{
            populate: "*"
        }
    })
}