import { Advertisement } from "./modules/advertising/advertisement.entity";
import { HomeSelection } from "./modules/articles/entities/home-selection.entity";
import "reflect-metadata";
import { RubricViews } from "./modules/articles/entities/rubric-views.entity";
import { DataSource } from "typeorm";
import { Admin } from "./modules/admins/entities/admin.entity";
import { User } from "./modules/users/entities/user.entity";
import { Article } from "./modules/articles/entities/article.entity";
import { Media } from "./modules/media/entities/media.entity";
import { Rubric } from "./modules/rubrics/entities/rubric.entity";

// export const AppDataSource = new DataSource({
//     type: "postgres",
//     host: process.env.DATABASE_HOST,
//     port: Number(process.env.DATABASE_PORT),
//     username: process.env.DATABASE_USERNAME,
//     password: `${process.env.DATABASE_PASSWORD}`,
//     database: process.env.DATABASE_NAME,
//     entities: [Admin, User, Article, Media, Rubric, RubricViews, HomeSelection, Advertisement],
//     synchronize: false,
//     logging: false,
//     migrations: ["src/migrations/*.ts"],
// });
export const AppDataSource = new DataSource({
    type: "mysql",
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT),
    username: process.env.DATABASE_USERNAME,
    password: `${process.env.DATABASE_PASSWORD}`,
    database: process.env.DATABASE_NAME,
    entities: [Admin, User, Article, Media, Rubric, RubricViews, HomeSelection, Advertisement],
    synchronize: false,
    logging: false,
    migrations: ["src/migrations/*.ts"],
});
