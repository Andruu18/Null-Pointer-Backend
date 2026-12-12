import { isValidObjectId, Types } from "mongoose";
import { IGroup } from "../Models/Group.Model";
import { StatusMembership } from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";
import { groupsService } from "../Services/Group.Service";
import { membershipsServices } from "../Services/Membership.Service";
import { userServices } from "../Services/User.Service";

type GroupCreator = {
  _id: Types.ObjectId;
  name: string;
  lastname: string;
  role: USER_ROLE;
};

type MyGroup = {
  _id: Types.ObjectId;
  name: string;
  role: USER_ROLE; // rol de quien consulta en este grupo
  isAdmin: boolean;
  createdAt: Date;
  createdBy: GroupCreator | null; // quien creó el grupo
};

const groupUseCases = {
  create: async (name: string, user_id: string) => {
    if (!isValidObjectId(user_id)) {
      throw new Error("USER-NOT-FOUND");
    }
    const user = await userServices.findById(user_id);
    if (!user) {
      throw new Error("USER-NOT-FOUND");
    }
    if (user.role === USER_ROLE.OLDER_ADULT) {
      throw new Error("USER-NOT-ALLOWED");
    }

    const userObjectId = new Types.ObjectId(user_id);

    const groupCreated = await groupsService.create({
      name,
      createdBy: userObjectId,
    });

    try {
      await membershipsServices.create({
        user: userObjectId,
        group: groupCreated._id,
        role: user.role,
        isAdmin: true,
        status: StatusMembership.Active,
      });
    } catch (error) { 
      await groupsService.deleteById(groupCreated.id);
      throw error;
    }

    // Devolvemos el grupo con los datos de quien lo creó
    return {
      ...groupCreated.toObject(),
      createdBy: {
        _id: user._id,
        name: user.name,
        lastname: user.lastname,
        role: user.role,
      },
    };
  },

  listMine: async (user_id: string): Promise<MyGroup[]> => {
    if (!isValidObjectId(user_id)) return [];

    const memberships = await membershipsServices.listActiveByUser(user_id);

    return memberships
      .filter((m) => m.group)
      .map((m) => {
        const group = m.group as unknown as Omit<IGroup, "createdBy"> & {
          _id: Types.ObjectId;
          createdAt: Date;
          createdBy: GroupCreator | null;
        };
        return {
          _id: group._id,
          name: group.name,
          role: m.role,
          isAdmin: m.isAdmin,
          createdAt: group.createdAt,
          createdBy: group.createdBy
            ? {
                _id: group.createdBy._id,
                name: group.createdBy.name,
                lastname: group.createdBy.lastname,
                role: group.createdBy.role,
              }
            : null,
        };
      });
  },
};

export type { MyGroup, GroupCreator };
export { groupUseCases };