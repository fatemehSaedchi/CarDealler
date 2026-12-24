// Rebuild the local database from the project's existing mock data.
const fs = require('node:fs')
const path = require('node:path')
const ts = require('../node_modules/typescript')
const vm = require('node:vm')

function loadMock(name) {
  const filename = path.join(__dirname, '..', 'src', 'mock', name + '.ts')
  const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS }
  }).outputText
  const exports = {}
  vm.runInNewContext(source, { exports }, { filename })
  return exports
}

const stamp = '2024-02-12T12:00:00.000Z'
const entity = (id, attributes) => ({ id, attributes: { createdAt: stamp, updatedAt: stamp, ...attributes } })
const named = titles => titles.map((title, i) => entity(i + 1, { title }))
const relation = item => ({ data: item })
const brands = loadMock('CarBrandsMock').CarBrandsMock.data
const classes = named(['Compact SUV', 'Midsize SUV', 'Luxury Compact SUV', 'Luxury Car', 'Full-size SUV', 'Sedan'])
const fuels = named(['Gas', 'Diesel', 'Hybrid', 'Electric'])
const transitions = named(['Automatic', 'Manual', 'CVT'])
const images = fs.readdirSync(path.join(__dirname, '..', 'public', 'assets', 'images'))
  .filter(name => /\.(jpg|jpeg)$/i.test(name))
  .map((name, i) => {
    const url = '/assets/images/' + name
    const format = { name, hash: 'local_' + i, ext: '.jpg', mime: 'image/jpeg', path: null, width: 800, height: 600, size: 0, url }
    return entity(100 + i, { ...format, formats: { thumbnail: format }, alternativeText: name, caption: null, previewUrl: null, provider: 'local', provider_metadata: null })
  })
const cars = loadMock('CarsMock').CarsMock.data.map((car, i) => {
  const a = car.attributes
  const brand = brands.find(b => a.title.toLowerCase().startsWith(b.attributes.title.toLowerCase()))
  const carClass = classes.find(c => c.attributes.title === a.car_class.data.attributes.title) || classes[0]
  const model = entity(i + 1, { title: a.title.slice((brand?.attributes.title.length || 0) + 1) || a.title })
  const image = a.thumbnail.data
  return entity(car.id, {
    ...a, Trending: i < 5, dealCount: i < 4 ? String(i + 1) : null,
    car_class: relation(carClass), car_brand: relation(brand || brands[0]), car_model: relation(model),
    fuel: relation(fuels[i === 3 ? 2 : 0]), transition: relation(transitions[0]),
    gallery: { data: [image, ...images.slice(i % Math.max(images.length - 2, 1), i % Math.max(images.length - 2, 1) + 2)] },
    features: [{ type: 'paragraph', format: 'plain', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Comfortable seating and modern interior.' }] }] }]
  })
})
const models = cars.map(c => c.attributes.car_model.data)
const menu = (id, title, links) => entity(id, {
  title, position: title, menu_items: { data: links.map(([title, link], i) => entity(i + 1, { title, link, rank: i + 1 })) }
})
const team = loadMock('TeamMembersMock').TeamMembersMock.map((m, i) => {
  const image = images.find(im => im.attributes.url === m.thumbNail)
  const fallback = entity(500 + i, { url: m.thumbNail, name: m.title, width: 600, height: 400 })
  return entity(i + 1, { title: m.title, image: relation(image || fallback) })
})
const db = {
  cars, 'car-brands': brands, 'car-classes': classes, 'car-models': models, fuels, transitions,
  services: loadMock('ServicesMock').ServicesMock.map((s, i) => entity(i + 1, s)),
  'team-members': team,
  albums: [menu(1, 'classicCars', []), menu(2, 'sportCars', [])].map((a, i) => ({
    id: a.id, attributes: { title: a.attributes.title, createdAt: stamp, updatedAt: stamp, Images: { data: i ? images.slice(5, 10) : images.slice(0, 5) } }
  })),
  menus: [
    menu(1, 'main menu', [['Home', '/'], ['Products', '/products'], ['About', '/about'], ['Location', '/location'], ['Contact', '/contact']]),
    menu(2, 'Support', [['Contact us', '/contact'], ['Location', '/location']])
  ],
  branches: [entity(1, { title: 'London', country: 'UK', city: 'London', address: '77 Highfield Road London N36 7SB', phone: '412 444 1124' })]
}
fs.writeFileSync(path.join(__dirname, 'db.json'), JSON.stringify(db, null, 2) + '\n')
require('./prepare-images.cjs')
