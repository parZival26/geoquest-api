import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';
import { Request } from 'express';

// Define los tipos posibles del payload del usuario
export type UserPayloadKey = 'userId' | 'email';

const GetUser = (data: UserPayloadKey | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<Request>();

  if (!request['user']) {
    throw new InternalServerErrorException(
      'User not found in request (AuthGuard called?)',
    );
  }

  // Si se especifica una propiedad específica, devolver solo esa propiedad
  if (data) {
    return request.user[data] as string;
  }

  // Si no se especifica, devolver todo el objeto usuario
  return request.user;
};

export const getUser = createParamDecorator(GetUser);
