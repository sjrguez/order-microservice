import { HttpStatus, Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { PrismaClient } from '../../generated/prisma/client';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { OrderPaginationDto } from './dto/order-pagination.dto';
import { ChangeOrderStatusDto } from './dto/change-order-status.dto';
import { firstValueFrom } from 'rxjs';
import { NATS_SERVICE } from 'src/config';

@Injectable()
export class OrdersService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger('OrdersService')
  constructor(
    @Inject(NATS_SERVICE) private readonly productsClient: ClientProxy
  ){
    super()
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Database connected')
  }

  async create(createOrderDto: CreateOrderDto) {

    try {
      
      const productIds = createOrderDto.items.map(item => item.productId)
      const products = await firstValueFrom( this.productsClient.send({cmd:'validate_products'}, productIds))


      const totalAmount = createOrderDto.items.reduce((acc, orderItem) => {
        const item = products.find(p => p.id === orderItem.productId)
        return item.price * orderItem.quantity + acc
      }, 0)

      const totalItems =  createOrderDto.items.reduce((acc, orderItem) => {
        return acc + orderItem.quantity
      }, 0)


      const order = await this.order.create({
        data: {
          totalAmount,
          totalItems,
          OrderItem: {
            createMany: {
              data: createOrderDto.items.map((item) => {
                return  {
                  price: products.find(p => p.id === item.productId).price,
                  productId: item.productId,
                  quantity: item.quantity
                }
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
      })


      return { 
        ...order,
        OrderItem: order.OrderItem.map(orderItem => {
          return {
            ...orderItem,
            name: products.find(p => p.id === orderItem.productId).name
          }
        })

       }

    } catch (error) {
      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: 'Check logs'
      })
    }
  }

  async findAll(orderPaginationDto: OrderPaginationDto) {
    const {status, limit, page} = orderPaginationDto

    const totalPages = await this.order.count({
      where: { status }
    }) 

    const currentPage = page ?? 1
    const perPage = limit ?? 10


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
  }
  }

  async findOne(id: string) {

    const order =  await this.order.findFirst({
      where: {id},
      include: {
          OrderItem: {
            select: {
              price: true,
              quantity: true,
              productId: true
            }
          }
      }
    })

    console.log(order)

    if(!order) {
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Order with id ${id} not found`
      })
    }

    
    const productIds = order.OrderItem.map(item => item.productId)
    const products: any[] =  await firstValueFrom( this.productsClient.send({cmd:'validate_products'}, productIds))

    return {
      ...order,
      OrderItem: order.OrderItem.map(orderItem => {
        return {
          ...orderItem,
          name: products.find(p => p.id === orderItem.productId).name
        }
      })
    }
  }

  async changeStatus(changeOrderStatusDto: ChangeOrderStatusDto) {
    
    const {id, status} = changeOrderStatusDto
    
    const order = await this.findOne(id);
    if(order.status === status) {
      return order
    }

    return this.order.update({
      where: {id},
      data: {status}
    })
  }
}
