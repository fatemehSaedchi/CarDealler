import axios from "axios";
import {toast} from "react-toastify";

export const apiClient = axios.create({
    // Original Strapi API
    // baseURL: 'https://cwebgostar.navaxcollege.com/api',
    // Local JSON Server alternative
    // baseURL: process.env.NEXT_PUBLIC_MOCK_API_URL || 'http://127.0.0.1:4000',
    baseURL: process.env.NEXT_PUBLIC_MOCK_API_URL || '/api/mock',
    timeout: 120000
})

// Preserve the Strapi query options for the mock API adapter.
apiClient.interceptors.request.use((config) => {
    if (config.params) {
        config.params = { __query: JSON.stringify(config.params), lang: 'fa' }
    } else {
        config.params = {lang: 'fa'}
    }
    return config
})

apiClient.interceptors.response.use(function (response) {
    return response.data
}, function (error){
if (error.response){
    if (error.response.status === 404){
        toast.error("منبع درخواستی یافت نشد.")
    }else if (error.response.status === 400){
        toast.error(error.response.data.error.message)
    }else if (error.response.status === 401){
        toast.error(error.response.data.error.message)
    }else if (error.response.status === 403){
        toast.error("به این بخش دسترسی ندارید.")
    } else {
        toast.error("خطایی رخ داد.")
    }
}else if (error.request){
    toast.error("سرور در دسترس نیست.")
}else {
    toast.error("خطای ناشناخته")

}
return Promise.reject(error)
})
