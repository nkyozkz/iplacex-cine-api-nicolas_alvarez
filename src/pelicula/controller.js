import { ObjectId } from 'mongodb'
import client from '../common/db.js'
import { Pelicula } from './pelicula.js'

const peliculaCollection = client.db('cine-db').collection('peliculas')

async function handleInsertPeliculaRequest(req, res){
	let data = req.body
	let pelicula = { ...Pelicula }
	delete pelicula._id

	pelicula.nombre = data.nombre
	pelicula.generos = data.generos
	pelicula.anioEstreno = data.anioEstreno

	await peliculaCollection.insertOne(pelicula)
	.then((d) => {
		if(d === null) return res.status(400).send(d)

		return res.status(201).send(d)
	})
	.catch((e) => {
		console.log(e)
		return res.status(500).send({ code: e })
	})
}

async function handleGetPeliculasRequest(req, res){
	await peliculaCollection.find({}).toArray()
	.then((data) => {
		return res.status(200).send(data)
	})
	.catch((e) => {
		return res.status(500).send({ code: e.code })
	})
}

async function handleGetPeliculaByIdRequest(req, res){
	let id = req.params.id

	try {
		let oid = ObjectId.createFromHexString(id)

		await peliculaCollection.findOne({ _id: oid })
		.then((data) => {
			if(data === null) return res.status(404).send(data)

			return res.status(200).send(data)
		})
		.catch((e) => { return res.status(500).send({ code: e.code }) })
	} catch (e) {
		return res.status(500).send('Id mal formado')
	}
}

async function handleUpdatePeliculaByIdRequest(req, res){
	let id = req.params.id

	try {
		let oid = ObjectId.createFromHexString(id)
		let data = req.body

		let query = { $set: data }

		await peliculaCollection.updateOne({ _id: oid }, query)
		.then((p) => {
			if(p === null) return res.status(404).send(p)

			return res.status(200).send(p)
		})
		.catch((e) => { return res.status(500).send({ code: e.code }) })
	} catch (e) {
		return res.status(500).send('Id mal formado')
	}
}

async function handleDeletePeliculaByIdRequest(req, res){
	let id = req.params.id

	try {
		let oid = ObjectId.createFromHexString(id)

		await peliculaCollection.deleteOne({ _id: oid })
		.then((p) => {
			if(p === null) return res.status(404).send(p)

			return res.status(200).send(p)
		})
		.catch((e) => { return res.status(500).send({ code: e.code }) })
	} catch (e) {
		return res.status(500).send('Id mal formado')
	}
}

export default {
	handleInsertPeliculaRequest,
	handleGetPeliculasRequest,
	handleGetPeliculaByIdRequest,
	handleUpdatePeliculaByIdRequest,
	handleDeletePeliculaByIdRequest
}