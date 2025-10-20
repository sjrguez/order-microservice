import { PaginationDto } from 'src/common/dtos';
import { OrderStatus } from 'generated/prisma/client';
export declare class OrderPaginationDto extends PaginationDto {
    status: OrderStatus;
}
