import {SpeedInsights} from '@vercel/speed-insights/next'
import {Analytics} from '@vercel/analytics/react'
import '@/styles/globals.css'
import '@/styles/icons.css'
import 'swiper/css'
import 'swiper/css/autoplay'
import 'swiper/css/free-mode'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/thumbs'
import 'swiper/css/effect-fade'
import 'react-toastify/dist/ReactToastify.css'
import {AppContext, AppInitialProps, default as NextApp} from 'next/app'
import type {AppProps} from 'next/app'
import {Layout} from '@/components'
import {Montserrat} from 'next/font/google'
import {HydrationBoundary, QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {ReactQueryDevtools} from '@tanstack/react-query-devtools'
import {ToastContainer} from 'react-toastify'
import {ModalContextProvider} from '@/store/ModalContext'
import {AuthContextProvider} from '@/store/AuthContext'
import {useState} from 'react'
import {isSSR} from '@/utils'
import {ApiResponseType, MenuType} from '@/types'
import mockDatabase from '../../mock-backend/db.json'

const montserrat = Montserrat({subsets: ['latin']})

function App({Component, ...pageProps}: AppProps & {initialQueryData?: {MenuData: ApiResponseType<MenuType>}}) {
    const MenuData: ApiResponseType<MenuType> = pageProps.initialQueryData?.MenuData || {
        data: mockDatabase.menus,
        meta: {pagination: {page: 1, pageSize: 25, pageCount: 1, total: mockDatabase.menus.length}}
    }
    const [queryClient] = useState(() => new QueryClient({
        defaultOptions: {queries: {
            refetchOnWindowFocus: false,
            refetchIntervalInBackground: false,
            retry: 0,
            staleTime: 60 * 1000
        }}
    }))

    return (
        <>
            <style jsx global>{`html { font-family: ${montserrat.style.fontFamily}; }`}</style>
            <QueryClientProvider client={queryClient}>
                <HydrationBoundary state={pageProps.pageProps.dehydratedState}>
                    <AuthContextProvider>
                        <ModalContextProvider>
                            <div id="portal"/>
                            <Layout MenuData={MenuData}>
                                <Component {...pageProps}/>
                                <ToastContainer position="top-right" autoClose={5000} newestOnTop
                                    closeOnClick rtl={false} pauseOnFocusLoss={false}
                                    draggable={false} theme="dark" className="custom-toast-container"/>
                                <SpeedInsights/>
                                <Analytics/>
                            </Layout>
                            <ReactQueryDevtools initialIsOpen={false}/>
                        </ModalContextProvider>
                    </AuthContextProvider>
                </HydrationBoundary>
            </QueryClientProvider>
        </>
    )
}

App.getInitialProps = async (context: AppContext): Promise<any & AppInitialProps> => {
    const ctx = await NextApp.getInitialProps(context)
    let MenuData = null
    try {
        if (isSSR()) {
            const apiUrl = process.env.NEXT_PUBLIC_MOCK_API_URL
            if (apiUrl) {
                MenuData = await (await fetch(`${apiUrl}/menus`)).json()
            } else {
                const total = mockDatabase.menus.length
                MenuData = {data: mockDatabase.menus, meta: {pagination: {
                    page: 1, pageSize: 25, pageCount: Math.ceil(total / 25), total
                }}}
            }
        }
    } catch {
        return {...ctx, initialQueryData: {MenuData: null}}
    }
    return {...ctx, initialQueryData: {MenuData}}
}

export default App
