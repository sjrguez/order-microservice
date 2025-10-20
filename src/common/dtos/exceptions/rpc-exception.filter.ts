import { ArgumentsHost, Catch, RpcExceptionFilter } from "@nestjs/common";
import { RpcException } from "@nestjs/microservices";

@Catch()
export class RpcCustomExceptionFilter implements RpcExceptionFilter {
    catch(exception: RpcException | any, host: ArgumentsHost): any {
        
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        let rpcError = exception.response ?? exception

        if((exception instanceof RpcException)){
            rpcError = exception.getError()
        }
        if(
            typeof rpcError === 'object' &&
            'status' in rpcError &&
            'message' in rpcError
        ){
            
            const status = isNaN(+rpcError.status) ? 400 : +rpcError.status;
            return  response.status(status).json(rpcError);
        }
        
        response.status(401).json({
            status: 401,
            rpcError
        })
    }

}
