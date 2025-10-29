import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderPaginationDto } from './dto/order-pagination.dto';
import { ChangeOrderStatusDto } from './dto';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    create(createOrderDto: CreateOrderDto): Promise<{
        OrderItem: {
            name: any;
            productId: number;
            quantity: number;
            price: number;
        }[];
        status: import("generated/prisma/client").$Enums.OrderStatus;
        id: string;
        totalAmount: number;
        totalItems: number;
        paid: boolean;
        paidAt: Date | null;
        createdAt: Date;
        updatedat: Date;
    }>;
    findAll(orderPaginationDto: OrderPaginationDto): Promise<{
        data: {
            status: import("generated/prisma/client").$Enums.OrderStatus;
            id: string;
            totalAmount: number;
            totalItems: number;
            paid: boolean;
            paidAt: Date | null;
            createdAt: Date;
            updatedat: Date;
        }[];
        meta: {
            total: number;
            page: number | undefined;
            lastPage: number;
        };
    }>;
    findOne(id: string): Promise<{
        OrderItem: {
            name: any;
            productId: number;
            quantity: number;
            price: number;
        }[];
        status: import("generated/prisma/client").$Enums.OrderStatus;
        id: string;
        totalAmount: number;
        totalItems: number;
        paid: boolean;
        paidAt: Date | null;
        createdAt: Date;
        updatedat: Date;
    }>;
    changeOrderStatus(changeOrderStatusDto: ChangeOrderStatusDto): Promise<{
        status: import("generated/prisma/client").$Enums.OrderStatus;
        id: string;
        totalAmount: number;
        totalItems: number;
        paid: boolean;
        paidAt: Date | null;
        createdAt: Date;
        updatedat: Date;
    }>;
}
