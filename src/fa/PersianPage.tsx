import dynamic from 'next/dynamic'
import {useRouter} from 'next/router'

const pages: Record<string, React.ComponentType<any>> = {
    '/': dynamic(() => import('./pages/index')),
    '/about': dynamic(() => import('./pages/about')),
    '/contact': dynamic(() => import('./pages/contact')),
    '/location': dynamic(() => import('./pages/location')),
    '/products': dynamic(() => import('./pages/products')),
    '/product/[id]': dynamic(() => import('./pages/product/[id]'))
}

export function PersianPage(props: any) {
    const router = useRouter()
    const Page = pages[router.pathname]
    return Page ? <Page {...props}/> : <p>صفحه یافت نشد.</p>
}
