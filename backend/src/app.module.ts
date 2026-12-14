import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccesosModule } from './accesos/accesos.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ProductosModule } from './productos/productos.module';
import { VentasModule } from './ventas/ventas.module';
import { PedidosModule } from './pedidos/pedidos.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'farmacia_saavedra',
      autoLoadEntities: true,
      synchronize: true,
    }),
    AccesosModule,
    UsuariosModule,
    ProductosModule,
    VentasModule,
    PedidosModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}