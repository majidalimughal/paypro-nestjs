import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  PayProAuthenticationException,
  PayProException,
  PayProNotFoundException,
  PayProRateLimitException,
  PayProValidationException,
} from '@sharky095/paypro-common';

/**
 * Converts PayPro domain exceptions into NestJS HTTP exceptions.
 */
@Injectable()
export class PayProExceptionMapper {
  /**
   * Maps a PayPro exception to a NestJS HttpException.
   *
   * @param error - Unknown thrown value
   * @returns NestJS HttpException when the error is a PayProException; otherwise rethrows
   */
  toHttpException(error: unknown): HttpException {
    if (!(error instanceof PayProException)) {
      throw error;
    }

    const body = {
      message: error.message,
      provider: error.provider,
      code: error.code,
      requestId: error.requestId,
      correlationId: error.correlationId,
      details: error.details,
    };

    if (error instanceof PayProValidationException) {
      return new BadRequestException(body);
    }
    if (error instanceof PayProAuthenticationException) {
      return new UnauthorizedException(body);
    }
    if (error instanceof PayProNotFoundException) {
      return new NotFoundException(body);
    }
    if (error instanceof PayProRateLimitException) {
      return new HttpException(body, 429);
    }
    return new InternalServerErrorException(body);
  }
}
