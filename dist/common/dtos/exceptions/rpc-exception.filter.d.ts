import { ArgumentsHost, RpcExceptionFilter } from "@nestjs/common";
import { RpcException } from "@nestjs/microservices";
export declare class RpcCustomExceptionFilter implements RpcExceptionFilter {
    catch(exception: RpcException | any, host: ArgumentsHost): any;
}
