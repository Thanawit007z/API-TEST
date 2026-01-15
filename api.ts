import mongoose from "mongoose";
import express, { Request, Response } from "express";
import cors from "cors";

const app = express();
const mongoURI = "mongodb://admin:P%40ssw0rd@172.20.10.2:27017/test?authSource=admin";
const port = 8000;
app.use(express.json());
app.use(cors());

// กำหนดโครงสร้างข้อมูล (Schema)

const orderSchema = new mongoose.Schema({
    ordersNumber: Number,
    productID: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, 
    timestamps: Date
}, { collection: 'orders' });

const Order = mongoose.model('Order', orderSchema);

const productSchema = new mongoose.Schema({
    productName: String,
    price: Number,
}, { 
    collection: 'product',
    toJSON: { virtuals: true }, 
    toObject: { virtuals: true }
}); 

productSchema.virtual('orderDetail', {
    ref: Order,           
    localField: '_id',      
    foreignField: 'productID' 
});

const Product = mongoose.model('Product', productSchema);

const UserSchema = new mongoose.Schema({
    username : String ,
    password : Number,
    permission : String
}, { collection: 'user'});

const User = mongoose.model('User' , UserSchema);



// เชื่อมต่อ DB และเปิด Server
const start = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log("✅ Connected to MongoDB");
        
        app.listen(port, () => {
            console.log(`🚀 Server is running on http://localhost:${port}`);
        });
    } catch (err) {
        console.error("❌ Connection error:", err);
    }
};

start();

// API ดึงข้อมูล
app.get("/getAllData", async (req: Request, res: Response) => {
    try {
        const productId = '6961e86b4daeb91f168de667';
        const result = await Product.find({ _id: productId }).populate('orderDetail');
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json(error);
    }
});

app.post("/addProduct", async (req: Request, res: Response) => {
    try {
        const ProductList = req.body;
        const newProduct = new Product({
            productName: ProductList.productName,
            price: ProductList.price
        });
        await newProduct.save();
        res.json(newProduct);

    } catch (err) {
        res.status(500).json(err);
    }
});



app.get("/test", async (req, res) => {
    const data = 'yess'
    try {
        res.status(200).json({message : data})

    }catch(err) {
        res.status(500).json(err);
    }
})

app.post('/addUser', (req , res) => {
    try {
        const body = req.body;
        const newUser = new User({
            username : body.username,
            password : body.password,
            permission : body.permission
        })
        newUser.save();
        res.status(200).json("Create User Successfully")

    }catch(err) {
        res.status(500).json(err);
    }

})