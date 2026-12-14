import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core'
export const rooms=sqliteTable('rooms',{id:text('id').primaryKey(),owner:text('owner').notNull(),data:text('data').notNull(),rev:integer('rev').notNull()})
