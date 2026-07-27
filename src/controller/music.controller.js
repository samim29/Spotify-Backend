
const musicModel = require("../models/music.model");
const jwt = require("jsonwebtoken");
const {uploadFile} = require("../services/storage.service")
const albumModel = require("../models/album.model");






const createMusic = async (req, res) => {

    const token = req.cookies.token;
    let decoded;

    if(!token) {return res.status(401).json({ message : "Token not found : Unauthorized "});}


    try{
        decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(decoded.role !== "artist") {
            return res.status(403).json({ message : " You don't have access to create an music"});
        }

        const { title } = req.body;
        const file = req.file;

        const result = await uploadFile(file.buffer.toString("base64"));
        const uri = result.url;

        if (!uri) {
            return res.status(500).json({ message: "Upload failed" });
        }

        const music = await musicModel.create({
            uri,
            title,
            artist: decoded.id,
        })

        res.status(201).json({
            messge : "Music created successfully",
            music: {
                id: music._id,
                uri: music.uri,
                title: music.title,
                artist: music.artist,
            }
        })

    }catch(error){
        console.log(error);
        return res.status(401).json({ message : "Unauthorized "});
    }
}

const createAlbum = async (req, res) => {

    const { title, musics } = req.body;

    const album = await albumModel.create({
        title,
        artist: req.user.id,
        musics: musics,
    })

    res.status(201).json({
        message: "Album created successfully",
        album: {
            id: album._id,
            title: album.title,
            artist: album.artist,
            musics: album.musics,
        }
    })



}

async function getAllMusics(req, res) {
    const musics = await musicModel
        .find()
        .populate("artist", "username email")

    res.status(200).json({
        message: "Musics fetched successfully",
        musics: musics,
    })

}
const getAllAlbums = async (req, res) => {

    const albums = await albumModel.find().select("title artist").populate("artist", "username email")

    res.status(200).json({
        message: "Albums fetched successfully",
        albums: albums,
    })

}

const getAlbumById = async (req, res) => {

    const albumId = req.params.albumId;

    const album = await albumModel.findById(albumId).populate("artist", "username email").populate("musics")

    return res.status(200).json({
        message: "Album fetched successfully",
        album: album,
    })

}



module.exports = { createMusic, createAlbum, getAllMusics, getAllAlbums, getAlbumById }