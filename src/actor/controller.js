import { ObjectId } from 'mongodb'
import client from '../common/db.js'
import { Actor } from './actor.js'

const actorCollection = client.db('cine-db').collection('actores')
const peliculaCollection = client.db('cine-db').collection('peliculas')

async function handleInsertActorRequest(req, res){
	let data = req.body
	let nombrePelicula = data.nombrePelicula || data.idPelicula

	await peliculaCollection.findOne({ nombre: nombrePelicula })
	.then(async (p) => {
		if(p === null) return res.status(404).send({ message: 'Pelicula no encontrada' })

		let actor = { ...Actor }
		delete actor._id

		actor.idPelicula = p._id.toString()
		actor.nombre = data.nombre
		actor.edad = data.edad
		actor.estaRetirado = data.estaRetirado
		actor.premios = data.premios

		await actorCollection.insertOne(actor)
		.then((d) => {
			if(d === null) return res.status(400).send(d)

			return res.status(201).send(d)
		})
		.catch((e) => {
			console.log(e)
			return res.status(500).send({ code: e })
		})
	})
	.catch((e) => {
		return res.status(500).send({ code: e })
	})
}

async function handleGetActoresRequest(req, res){
	await actorCollection.find({}).toArray()
	.then((data) => {
		return res.status(200).send(data)
	})
	.catch((e) => {
		return res.status(500).send({ code: e.code })
	})
}

async function handleGetActorByIdRequest(req, res){
	let id = req.params.id

	try {
		let oid = ObjectId.createFromHexString(id)

		await actorCollection.findOne({ _id: oid })
		.then(async (data) => {
			if(data !== null) return res.status(200).send(data)

			await actorCollection.find({ idPelicula: id }).toArray()
			.then((actores) => {
				if(actores.length === 0) return res.status(404).send(null)

				return res.status(200).send(actores)
			})
			.catch((e) => { return res.status(500).send({ code: e.code }) })
		})
		.catch((e) => { return res.status(500).send({ code: e.code }) })
	} catch (e) {
		return res.status(500).send('Id mal formado')
	}
}

async function handleGetActoresByPeliculaIdRequest(req, res){
	let idPelicula = req.params.pelicula

	await actorCollection.find({ idPelicula: idPelicula }).toArray()
	.then((data) => {
		return res.status(200).send(data)
	})
	.catch((e) => {
		return res.status(500).send({ code: e.code })
	})
}

export default {
	handleInsertActorRequest,
	handleGetActoresRequest,
	handleGetActorByIdRequest,
	handleGetActoresByPeliculaIdRequest
}