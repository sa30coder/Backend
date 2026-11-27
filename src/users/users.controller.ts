
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get('/user-id')
  findUserById(@Query('id') id: string) {
    return this.usersService.findById(id);
  }
@Put('/user')
updateUserById(
  @Body() updateUserDto: UpdateUserDto,
  @Query('id') id: string,
) {
  return this.usersService.updateById(updateUserDto, id);
}
}
