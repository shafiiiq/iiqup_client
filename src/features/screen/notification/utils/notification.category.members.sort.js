export const sortMembersCurrentUserFirst = (members, currentUserCode) => {
  const currentUser = currentUserCode ? members.find((member) => member.uniqueCode === currentUserCode) : undefined;
  const otherMembers = members
    .filter((member) => member !== currentUser)
    .sort((firstMember, secondMember) => firstMember.name.localeCompare(secondMember.name));
  return currentUser ? [currentUser, ...otherMembers] : otherMembers;
};