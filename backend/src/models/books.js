const mongoose = require('mongoose');

const bookSchema=  new mongoose.Schema(
    {
        title:{
            type: String,
            required: [true, 'Book title is required'],
            trim : true,
            maxLength: [200,'Title can not exceed 200 characters'],
        },
        author:{
            type:String,
            required: [true, 'Author name is required'],
            trim: true,
            maxLength: [100,'Author name cannot exceed 100 characters'],
        },
        isbn:{
            type: String,
            required: [true,'ISBN is required'],
            unique: true,
            trim: true,
            match: [/^(?:\d{10}|\d{13})$/,'ISBN should be 10-13 digits'],
        },
        category: {
            type: String,
            required: [true,'Category is required'],
            enum: ['Fiction','Non Fiction','Science','History','Technology','Arts','Others'],
            default: 'Others'
        },
        publishedYear: {
            type: Number,
            required: [true, 'Published year is required'],
            min: [1000, 'Year must be valid'],
            max: [new Date().getFullYear(), 'Year cannot be in the future']
        },
        availableCopies: {
            type: Number,
            required: true,
            min: [0, 'Available copies cannot be negative'],
            default: 0
        },
        totalCopies:{
            type:Number,
            required: [true,'Total copies is required'],
            min:[1,'Total copies must be atleast 1'],
        }
    },
    {timestamps: true}
);

bookSchema.pre('save', async function(next){
    
    if(this.availableCopies> this.totalCopies)
    {
        throw new Error('Available copies cannot be greater than total copies');
    }
});

module.exports= mongoose.model('Book',bookSchema);