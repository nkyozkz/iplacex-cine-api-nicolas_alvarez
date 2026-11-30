import express, { urlencoded } from 'express'
import cors from 'cors'

import client from './src/common/db.js'
import peliculaRoutes from './src/pelicula/routes.js'
import ActorRoutes from './src/actor/routes.js'

const PORT = 3000 || 4000
const app = express()

app.use(express.json())
app.use(urlencoded({ extended: true }))
app.use(cors())

app.get('/', (req, res) => {
	let message = 'Bienvenido al cine Iplacex'

	return res.status(200).send(message)
})

app.use('/api', peliculaRoutes)
app.use('/api', ActorRoutes)

await client.connect()
.then(() => {
	console.log('Conectado al cluster')

	app.listen(PORT, () => {
		console.log(`Servidor corriendo en http://localhost:${PORT}`)
	})
})
.catch((e) => { console.log(e) })