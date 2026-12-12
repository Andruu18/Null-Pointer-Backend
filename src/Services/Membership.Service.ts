import { Membership,MembershipModel,StatusMembership } from "../Models/Membership.Model";

const membershipsServices = {
  create: async (membership: Membership) => {
    await MembershipModel.create(membership);
  },
  listActiveByUser: async (user: string) => {
  return await MembershipModel.find({
    user,
    status: StatusMembership.Active,
  })
    .populate({
      path: "group",
      populate: { path: "createdBy", select: "name lastname role" },
    })
    .sort({ createdAt: -1 });
},
};

export { membershipsServices };