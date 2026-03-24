import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { CreateUserDto } from './dto/user.dto';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
// import { UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User.name)
        private userModel,
    ) { }

    async create(createUserDto: CreateUserDto) {
        const user = new this.userModel(createUserDto);
        return user.save();
    }
    async findByEmail(email: string) {
        return this.userModel.findOne({ email });
    }
    async findById(id: string) {
        return this.userModel.findById(id).select('-password');
    }
    async search(query: string) {
        return this.userModel.find({
            $or: [
                { name: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        }).select('-password').limit(10);
    }
    async comparePassword(password: string, hash: string) {
        return bcrypt.compare(password, hash);
    }
}
