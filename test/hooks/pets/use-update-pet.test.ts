import { act, renderHook } from "@testing-library/react-native";

import { type Pet } from "@/pets/pet";
import { updatePet as sendPet } from "@/pets/pets-api";
import { useUpdatePet } from "@/pets/use-update-pet";
import { createRequestError } from "@/supabase/request-error";

const mockUpdateLocalPet = jest.fn();

jest.mock("@/pets/pets-api");

jest.mock("@/pets/pet-provider", () => {
  return {
    usePets: () => {
      return { updatePet: mockUpdateLocalPet };
    },
  };
});

jest.mock("@/session/session-provider", () => {
  return {
    useSession: () => {
      return { account: { userId: "user-1" } };
    },
  };
});

const openedPet: Pet = {
  id: "pet-1",
  species: "cat",
  name: "コタロ",
  sex: "male",
  breed: "mixed",
  breedOther: null,
  birthDate: "2020-01-01",
  coatColor: null,
  microchipNumber: null,
  photo: null,
  updatedAt: "2027-01-01T00:00:00Z",
};

describe("useUpdatePet", () => {
  test("保存に失敗したら文のキーを返し、次に保存するときは、失敗した内容とも比べる", async () => {
    const consoleWarn = jest.spyOn(console, "warn").mockImplementation();
    const sendPetMock = jest.mocked(sendPet);
    const failedPet = { ...openedPet, name: "コタ" };
    const nextPet = { ...openedPet, name: "コタロウ" };

    const { result } = await renderHook(() => {
      return useUpdatePet();
    });

    sendPetMock.mockRejectedValueOnce(createRequestError(true, null));
    await act(async () => {
      expect(await result.current(openedPet, failedPet)).toBe("error.offline");
    });

    sendPetMock.mockResolvedValueOnce({ name: "コタロウ" });
    await act(async () => {
      expect(await result.current(openedPet, nextPet)).toBeNull();
    });

    expect(sendPetMock).toHaveBeenNthCalledWith(1, failedPet, [openedPet]);
    expect(sendPetMock).toHaveBeenNthCalledWith(2, nextPet, [openedPet, failedPet]);
    expect(mockUpdateLocalPet).toHaveBeenLastCalledWith("user-1", "pet-1", { name: "コタロウ" });

    consoleWarn.mockRestore();
  });
});
