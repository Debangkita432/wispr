import mongoose,{Schema,Document} from "mongoose";


export interface message extends Document{
    content:String;
    createdAt:Date
}

const messageSchema:Schema<message>=new Schema({
    content:{
        type:String,
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now,
        required:true

    }
})

//user 
export interface user extends Document{
    userName:String;
    email:String;
    password:String;
    verifyCode:String;
    verifyCodeExpiry:Date;
    isVerified:Boolean;
    isAcceptingMessage:Boolean;
    messages:message[]
}

const userSchema:Schema<user>=new Schema({
    userName:{
        type:String,
        required:[true,"user name is required"],
        trim:true,
        unique:true,
    },
    email:{
        type:String,
        required:[true,"email is required"],
        unique:true,
        match:[/.+\@.+\..+/,"please enter a valid email"]
},
    password:{
        type:String,
        required:[true,"password is required"],
    },
    verifyCode:{
        type:String,
        required:[true,"verify code is required"],
        
    },
    verifyCodeExpiry:{
        type:Date,
        required:[true,"verify code expiry is required"],
    },
    isVerified:{
        type:Boolean,
        default:false
    },

    isAcceptingMessage:{
        type:Boolean,
        default:true
    },
    messages:{
        type:[messageSchema],
    }
})

const userModel=(mongoose.models.user as mongoose.Model<user>) || mongoose.model<user>("user",userSchema)

export default userModel;