"use client";

import { AiOutlineMenu } from "react-icons/ai";
import { useCallback, useState } from "react";
import Avatar from "../Avatar";
import MenuItem from "./MenuItem";
import useLoginModal from "@/app/hooks/useLoginModal";
import useRegisterModal from "@/app/hooks/useRegisterModal";
import { useLogoutUser } from "@/app/hooks/useUser";
import useRentModal from "@/app/hooks/useRentModal";
import { useRouter } from "next/navigation";

type UserMenuProps = {
  currentUser?: any | null;
};

export default function UserMenu({ currentUser }: UserMenuProps) {
  const router = useRouter();
  const loginModal = useLoginModal();
  const registerModal = useRegisterModal();
  const rentModal = useRentModal();

  const [isOpen, setIsOpen] = useState(false);
  const { mutate: logout } = useLogoutUser();
  
  const toggleOpen = useCallback(() => {
    setIsOpen((value) => !value);
  }, []);

  const handleLogout = useCallback(() => {
    logout(undefined, {
      onSuccess: () => {
        setIsOpen(false);
      },
    });
  }, [logout]);

  const onRent = useCallback(() => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    rentModal.onOpen();
  }, [currentUser, loginModal, rentModal]);

  return (
    <div className="relative">
      <div className="flex flex-row items-center gap-3">
        <div
          onClick={onRent}
          className="
            hidden
            md:block
            text-sm
            font-semibold
            py-3
            px-4
            rounded-full
            hover:bg-neutral-100
            transition
            cursor-pointer
          "
        >
          StayNest your home
        </div>

        <div
          onClick={toggleOpen}
          className="
            p-4
            md:py-1
            md:px-2
            border
            border-neutral-200
            flex
            flex-row
            items-center
            gap-3
            rounded-full
            cursor-pointer
            hover:shadow-md
            transition
          "
        >
          <AiOutlineMenu />

          <div>
            <Avatar
              src={currentUser?.data?.image}
              isAuthenticated={Boolean(currentUser)}
            />
          </div>
        </div>
      </div>

      {isOpen && (
        <div
          className="
            absolute
            rounded-xl
            shadow-md
            w-[40vw]
            md:w-3/4
            bg-white
            overflow-hidden
            right-0
            top-12
            text-sm
          "
        >
          <div className="flex flex-col cursor-pointer">
            {currentUser ? (
              <>
                <MenuItem
                  onClick={() => router.push("/dashboard")}
                  label="Dashboard"
                />

                <MenuItem
                  onClick={() => router.push("/trips")}
                  label="My trips"
                />

                <MenuItem
                  onClick={() =>  router.push("/favorites")}
                  label="My favorites"
                />

                <MenuItem
                  onClick={() => router.push("/reservations")}
                  label="My reservations"
                />

                <MenuItem
                  onClick={() => router.push("/properties")}
                  label="My properties"
                />

                <MenuItem
                  onClick={rentModal.onOpen}
                  label="StayNest my home"
                />

                <hr />

                <MenuItem
                  onClick={handleLogout}
                  label="Logout"
                />
              </>
            ) : (
              <>
                <MenuItem
                  onClick={loginModal.onOpen}
                  label="Login"
                />

                <MenuItem
                  onClick={registerModal.onOpen}
                  label="Sign up"
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
