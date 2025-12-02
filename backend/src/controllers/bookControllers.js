const Book = require('../models/books');
const mongoose = require('mongoose');

exports.getAllBooks = async (req,res,next)=> {
    try{
        const { category, author, search}= req.query;
        let query={};
        if(category){
            query.category= category;
        }

        if(author){
            query.author={ $regex: author, $options: 'i'};
        }

        if(search){
            query.$or=[
                {title: { $regex: search, $options:'i'}},
                {author: { $regex: search, $options:'i'}}
            ];
        }

        const books = await Book.find(query).sort({createdAt: -1});
        res.status(200).json({
            success:true,
            count: books.length,
            data:{books}
        });
    }catch (error){
        next(error);
    }
};

exports.getBookById = async (req,res,next)=>{
    try {
        const {id} = req.params;

        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({
                success: false,
                message: 'Invalid book id format'
            });
        }

        const book = await Book.findById(id);

        if(!book){
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        res.status(200).json({
            success:true,
            data: {book}
        })
    } catch (error) {
        next(error);
    }
};

exports.createBook = async (req,res,next)=>{
    try {
        const { title,author,isbn,category, publishedYear, availableCopies,totalCopies}= req.body;
        const existingBook = await Book.findOne({isbn});
        if(existingBook){
            return res.status(400).json({
                success: false,
                message: 'Book with this ISBN already exists'
            });
        }

        const book = await Book.create({
            title,
            author,
            isbn,
            category,
            publishedYear,
            availableCopies,
            totalCopies
        });

        res.status(201).json({
            success:true,
            message: 'Book created successfully',
            data: { book }
        })
    } catch (error) {
        if(error.name === 'ValidationError')
        {
            const messages =Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: messages
            });
        }
        next(error);
    }
};

exports.updateBook = async (req,res,next)=> {
    try{
        const {id} = req.params;
        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({
                success: false,
                message: 'Invalid bookd ID format'
            });
        }

        const book = await Book.findById(id);

        if(!book){
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        const allowedUpdates = ['title','author','category','publishedYear','availableCopies','totalCopies'];
        allowedUpdates.forEach(field => {
            if(req.body[field] !== undefined){
                book[field] = req.body[field];
            }
        });

        await book.save();

        res.status(200).json({
            success: true,
            message: 'Book updated successfully',
            data: {book}
        });
    }catch(error){
        if(error.name=== 'ValidationError'){
            const messages= Object.values(error.errors).map(err=> err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: messages
            });
        }
        next(error);
    }
};

exports.deleteBook= async (req,res,next)=>{
    try{
        const {id} = req.params;
        
        if(!mongoose.Types.ObjectId.isValid(id))
        {
            return res.status(400).json({
                success: false,
                message: 'Invalid book Id format'
            });
        }

        const book = await Book.findById(id);

        if(!book){
            return res.status(400).json({
                success: false,
                message: 'Book not found'
            });
        }

        await book.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Book deleted successfully',
            data:{}
        });
    } catch(error){
        next(error);
    }
};