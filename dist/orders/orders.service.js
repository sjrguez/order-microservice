"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("../../generated/prisma/client");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const config_1 = require("../config");
let OrdersService = class OrdersService extends client_1.PrismaClient {
    productsClient;
    logger = new common_1.Logger('OrdersService');
    constructor(productsClient) {
        super();
        this.productsClient = productsClient;
    }
    async onModuleInit() {
        await this.$connect();
        this.logger.log('Database connected');
    }
    async create(createOrderDto) {
        try {
            const productIds = createOrderDto.items.map(item => item.productId);
            const products = await (0, rxjs_1.firstValueFrom)(this.productsClient.send({ cmd: 'validate_products' }, productIds));
            const totalAmount = createOrderDto.items.reduce((acc, orderItem) => {
                const item = products.find(p => p.id === orderItem.productId);
                return item.price * orderItem.quantity + acc;
            }, 0);
            const totalItems = createOrderDto.items.reduce((acc, orderItem) => {
                return acc + orderItem.quantity;
            }, 0);
            const order = await this.order.create({
                data: {
                    totalAmount,
                    totalItems,
                    OrderItem: {
                        createMany: {
                            data: createOrderDto.items.map((item) => {
                                return {
                                    price: products.find(p => p.id === item.productId).price,
                                    productId: item.productId,
                                    quantity: item.quantity
                                };
                            })
                        }
                    }
                },
                include: {
                    OrderItem: {
                        select: {
                            price: true,
                            quantity: true,
                            productId: true
                        }
                    }
                }
            });
            return {
                ...order,
                OrderItem: order.OrderItem.map(orderItem => {
                    return {
                        ...orderItem,
                        name: products.find(p => p.id === orderItem.productId).name
                    };
                })
            };
        }
        catch (error) {
            throw new microservices_1.RpcException({
                status: common_1.HttpStatus.BAD_REQUEST,
                message: 'Check logs'
            });
        }
    }
    async findAll(orderPaginationDto) {
        const { status, limit, page } = orderPaginationDto;
        const totalPages = await this.order.count({
            where: { status }
        });
        const currentPage = page ?? 1;
        const perPage = limit ?? 10;
        return {
            data: await this.order.findMany({
                skip: (currentPage - 1) * perPage,
                take: perPage,
                where: { status }
            }),
            meta: {
                total: totalPages,
                page,
                lastPage: Math.ceil(totalPages / perPage)
            }
        };
    }
    async findOne(id) {
        const order = await this.order.findFirst({
            where: { id },
            include: {
                OrderItem: {
                    select: {
                        price: true,
                        quantity: true,
                        productId: true
                    }
                }
            }
        });
        console.log(order);
        if (!order) {
            throw new microservices_1.RpcException({
                status: common_1.HttpStatus.NOT_FOUND,
                message: `Order with id ${id} not found`
            });
        }
        const productIds = order.OrderItem.map(item => item.productId);
        const products = await (0, rxjs_1.firstValueFrom)(this.productsClient.send({ cmd: 'validate_products' }, productIds));
        return {
            ...order,
            OrderItem: order.OrderItem.map(orderItem => {
                return {
                    ...orderItem,
                    name: products.find(p => p.id === orderItem.productId).name
                };
            })
        };
    }
    async changeStatus(changeOrderStatusDto) {
        const { id, status } = changeOrderStatusDto;
        const order = await this.findOne(id);
        if (order.status === status) {
            return order;
        }
        return this.order.update({
            where: { id },
            data: { status }
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(config_1.NATS_SERVICE)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], OrdersService);
//# sourceMappingURL=orders.service.js.map