import type {NextApiRequest, NextApiResponse} from 'next'
import database from '../../../../mock-backend/db.json'

type Entity = {id: number; attributes: Record<string, unknown>}
const collections = database as unknown as Record<string, Entity[]>
const {queryCollection} = require('../../../../mock-backend/query.cjs') as {
    queryCollection: (items: Entity[], query: Record<string, unknown>) => unknown
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    const parts = Array.isArray(req.query.path) ? req.query.path : [req.query.path]
    const [collection, id] = parts

    // Demo responses for the existing login and registration forms.
    // No credentials are stored and the token has no authentication meaning.
    if (req.method === 'POST' && (
        parts.join('/') === 'auth/local' || parts.join('/') === 'auth/local/register'
    )) {
        const {username, identifier, email, password} = req.body || {}
        const name = username || identifier
        if (typeof name !== 'string' || !name || typeof password !== 'string' || !password ||
            (parts.length === 3 && !email)) {
            return res.status(400).json({error: {message: "لطفاً فیلدهای ضروری را تکمیل کنید."}})
        }
        const now = new Date().toISOString()
        return res.status(200).json({
            jwt: 'local-demo-session',
            user: {id: 1, username: name, email: email || (name.includes('@') ? name : ''),
                provider: 'local', confirmed: true, blocked: false, createdAt: now, updatedAt: now}
        })
    }

    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET')
        return res.status(405).json({error: {message: "این نسخه نمایشی فقط برای مشاهده است."}})
    }
    if (!collection || !Object.prototype.hasOwnProperty.call(collections, collection) || parts.length > 2) {
        return res.status(404).json({error: {message: "یافت نشد"}})
    }
    const items = collections[collection]
    if (id) {
        const item = items.find(entry => String(entry.id) === id)
        return item ? res.status(200).json({data: item, meta: {}})
            : res.status(404).json({error: {message: "یافت نشد"}})
    }
    try {
        const raw = req.query.__query
        const query = typeof raw === 'string' ? JSON.parse(raw) : {}
        return res.status(200).json(queryCollection(items, query))
    } catch {
        return res.status(400).json({error: {message: "درخواست نامعتبر"}})
    }
}
