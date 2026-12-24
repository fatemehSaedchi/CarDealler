// One-time setup for product image folders and URL fields.
// Running this again resets product image URLs to the standard paths below.
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const dbPath = path.join(__dirname, 'db.json')
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'))
const names = ['front.jpg', 'interior.jpg', 'rear.jpg']

function setImagePath(image, url) {
  const attributes = image.attributes
  attributes.url = url
  if (attributes.formats?.thumbnail) attributes.formats.thumbnail.url = url
  return image
}

for (const car of db.cars) {
  const slug = car.attributes.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const directory = path.join(root, 'public', 'assets', 'images', 'cars', slug)
  fs.mkdirSync(directory, { recursive: true })
  const keep = path.join(directory, '.gitkeep')
  if (!fs.existsSync(keep)) fs.writeFileSync(keep, '')
  const prefix = '/assets/images/cars/' + slug + '/'
  const cover = car.attributes.thumbnail.data
  setImagePath(cover, prefix + 'cover.jpg')
  const previous = car.attributes.gallery?.data || []
  car.attributes.gallery = {
    data: names.map((name, index) => {
      const image = structuredClone(previous[index] || cover)
      image.id = 10000 + car.id * 10 + index
      return setImagePath(image, prefix + name)
    })
  }
}
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2) + '\n')
