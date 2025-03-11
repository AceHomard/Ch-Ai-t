"use client";

import UserSearch from "../../components/UserSearch";
import FriendRequests from "../../components/FriendRequests";

const FriendsPage = () => {
  return (
    <div>
      <h1>Friends</h1>
      <UserSearch />
      <FriendRequests />
    </div>
  );
};

export default FriendsPage;