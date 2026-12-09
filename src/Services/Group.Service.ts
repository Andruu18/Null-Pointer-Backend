import { IGroup,GroupModel } from "../Models/Group.Model";

const groupsService = {
  create: async (group: IGroup) => {
    return await GroupModel.create(group);
  },
  deleteById: async (id: string) => {
    await GroupModel.findByIdAndDelete(id);
  },
};

export { groupsService };