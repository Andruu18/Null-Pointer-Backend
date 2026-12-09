import { Types } from "mongoose";
import { IGroup } from "../Models/Group.Model";
import { StatusMembership } from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";
import { groupsService } from "../Services/Group.Service";
import { membershipsServices } from "../Services/Membership.Service";
import { userServices } from "../Services/User.Service";

type MyGroup = {
  _id: Types.ObjectId;
  name: string;
  role: USER_ROLE;
  isAdmin: boolean;
  createdAt: Date;
};

const groupUseCases = {
  create: async (name: string, user_id: string) => {
    const user = await userServices.findById(user_id);
    if (!user) {
      throw new Error("USER-NOT-FOUND");
    }
    // El paciente no puede crear grupos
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
      // Compensación: no dejar un grupo sin integrantes
      await groupsService.deleteById(groupCreated.id);
      throw error;
    }

    return groupCreated;
  },

  listMine: async (user_id: string): Promise<MyGroup[]> => {
    const memberships = await membershipsServices.listActiveByUser(user_id);

    return memberships
      .filter((m) => m.group) // por si algún grupo fue borrado
      .map((m) => {
        const group = m.group as unknown as IGroup & {
          _id: Types.ObjectId;
          createdAt: Date;
        };
        return {
          _id: group._id,
          name: group.name,
          role: m.role,
          isAdmin: m.isAdmin,
          createdAt: group.createdAt,
        };
      });
  },
};

export type { MyGroup };
export { groupUseCases };