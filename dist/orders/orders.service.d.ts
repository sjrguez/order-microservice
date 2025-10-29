import { OnModuleInit } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { PrismaClient } from '../../generated/prisma/client';
import { ClientProxy } from '@nestjs/microservices';
import { OrderPaginationDto } from './dto/order-pagination.dto';
import { ChangeOrderStatusDto } from './dto/change-order-status.dto';
export declare class OrdersService extends PrismaClient implements OnModuleInit {
    private readonly productsClient;
    private readonly logger;
    constructor(productsClient: ClientProxy);
    onModuleInit(): Promise<void>;
    create(createOrderDto: CreateOrderDto): Promise<{
        OrderItem: {
            name: any;
            productId: number;
            quantity: number;
            price: number;
        }[];
        status: import("../../generated/prisma/client").$Enums.OrderStatus;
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
            status: import("../../generated/prisma/client").$Enums.OrderStatus;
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
        status: import("../../generated/prisma/client").$Enums.OrderStatus;
        id: string;
        totalAmount: number;
        totalItems: number;
        paid: boolean;
        paidAt: Date | null;
        createdAt: Date;
        updatedat: Date;
    }>;
    changeStatus(changeOrderStatusDto: ChangeOrderStatusDto): Promise<{
        status: import("../../generated/prisma/client").$Enums.OrderStatus;
        id: string;
        totalAmount: number;
        totalItems: number;
        paid: boolean;
        paidAt: Date | null;
        createdAt: Date;
        updatedat: Date;
    }>;
}
