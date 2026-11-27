
import {
  Injectable,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';

import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto';

import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) { }

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.userModel.findOne({
      email: createUserDto.email,
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(
      createUserDto.password,
      10,
    );

    const user = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });

    const savedUser = await user.save();

    const { password, ...safeUser } = savedUser.toObject();

    return safeUser;
  }

  async findAll() {
    return this.userModel.find().select('-password').exec();
  }

  async findById(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel
      .findById(id)
      .select('-password')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }


  async updateById(
    updateUserDto: UpdateUserDto,
    id: string,
  ) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid user ID');
    }

    const updates = { ...updateUserDto };

    if (updates.email !== undefined) {
      updates.email = updates.email.toLowerCase().trim();
    }

    if (updates.password) {
      updates.password = await bcrypt.hash(
        updates.password,
        10,
      );
    }

    try {
      const user = await this.userModel
        .findByIdAndUpdate(id, updates, {
          new: true,
          runValidators: true,
        })
        .select('-password')
        .exec();

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (error) {
      if (error?.code === 11000) {
        throw new ConflictException('Email already exists');
      }

      throw error;
    }
  }
  async findByEmail(email: string) {
    return this.userModel
      .findOne({ email })
      .select('+password')
      .exec();
  }

}
