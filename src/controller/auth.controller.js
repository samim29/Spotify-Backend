const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');


const userRegisterHandler = async (req, res) => {
    // console.log(req.body);
    const {username, email, password, role = "user"} = req.body;

    if (!username || !username.trim()) {
        return res.status(400).json({ message: "username Required" });
    }
    if (!email || !email.trim()) {
        return res.status(400).json({ message: "Email Required" });
    }
    if (!password) {
        return res.status(400).json({ message: "Password Required" });
    }

    try{
        const existingusername = await User.findOne({ username: username.trim() });
        if (existingusername) {
            return res.status(409).json({ message: "username already exists" });
        }

        const existingEmail = await User.findOne({ email: email.trim() });
        if (existingEmail) {
            return res.status(409).json({ message: "Email already exists" });
        }

        const hash = await bcrypt.hash(password,10);
        const user = await User.create({
            username: username.trim(),
            email: email.trim(),
            password : hash,
            role
        })

        const token = jwt.sign({
            id : user._id,
            role: user.role,
        },process.env.JWT_SECRET);
        
        res.cookie("token", token);
        return res.status(201).json({
            message : "user created successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    }catch(error){
        console.log(error.message);
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}


const userLoginHandler = async (req, res) => {
    const {username, email, password} = req.body;

    const user = await User.findOne({
        $or : [
            { username },
            { email }
        ]
    })

    if(!user){
        return res.status(401).json({ message : "Invalid credentials"});
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if(!isPasswordValid){
        return res.status(401).json({ message : "Invalid credintials"});
    }

    const token = jwt.sign({
        id : user._id,
        role : user.role
    },process.env.JWT_SECRET);

    res.cookie("token", token);

    //console.log(user);
    res.status(200).json({
        message : "Logged in successfully",
        user :{
            id : user._id,
            username : user.username,
            email : user.email,
            role : user.role
        }
    })

}




module.exports = {userRegisterHandler, userLoginHandler};