
import TasksService from "@app/modules/tasks/tasks.service";
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  providers: [TasksService],
})
export default class TasksModule {}
