import { type Pet } from "@/pets/pet";
import { updatePet } from "@/pets/pets-api";

/** サーバーにある、ペットの行 */
let serverRow: Record<string, unknown>;
const mockUpdate = jest.fn();

jest.mock("@/supabase/client", () => {
  return {
    supabase: {
      from: () => {
        return { update: mockUpdate };
      },
    },
  };
});

jest.mock("@/photos/save-photo", () => {
  return {
    ...jest.requireActual("@/photos/save-photo"),
    saveProfilePhoto: () => {
      return Promise.resolve({ uri: "data:image/jpeg;base64,saved" });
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
  photo: { uri: "data:image/jpeg;base64,old" },
  updatedAt: "2027-01-01T00:00:00Z",
};

describe("updatePet", () => {
  beforeEach(() => {
    serverRow = {
      id: "pet-1",
      species: "cat",
      name: "コタロ",
      sex: "male",
      breed: "mixed",
      breed_other: null,
      birth_date: "2020-01-01",
      coat_color: null,
      microchip_number: null,
      photo_path: "pet-1/photo.jpg",
      updated_at: "2027-01-01T00:00:00Z",
    };
    mockUpdate.mockReset();
    mockUpdate.mockImplementation((values: object) => {
      serverRow = { ...serverRow, ...values };

      const request = {
        eq: () => {
          return request;
        },
        select: () => {
          return request;
        },
        single: () => {
          return Promise.resolve({ data: serverRow, error: null, status: 200 });
        },
      };

      return request;
    });
  });

  test("編集中にほかの端末で直した名前を、古い名前に戻さない", async () => {
    serverRow.name = "コタロウ";

    const saved = await updatePet({ ...openedPet, coatColor: "茶トラ" }, [openedPet]);

    expect(mockUpdate).toHaveBeenCalledWith({ coat_color: "茶トラ" });
    expect(serverRow).toMatchObject({ name: "コタロウ", coat_color: "茶トラ" });
    // 手元のペットにも、ほかの端末で直した名前が入る
    expect(saved).toMatchObject({ name: "コタロウ", coatColor: "茶トラ" });
  });

  test("何も変えていなければ、サーバーの行を書き換えない", async () => {
    const saved = await updatePet({ ...openedPet }, [openedPet]);

    expect(mockUpdate).not.toHaveBeenCalled();
    // 手元のペットの名前なども、開いたときのものに戻さない
    expect(saved).toEqual({ updatedAt: null });
  });

  test("写真だけを変えたときは、写真の置き場所だけを送る", async () => {
    serverRow.name = "コタロウ";

    const saved = await updatePet({ ...openedPet, photo: { uri: "file:///new.jpg" } }, [openedPet]);

    expect(mockUpdate).toHaveBeenCalledWith({ photo_path: "pet-1/photo.jpg" });
    expect(saved).toMatchObject({ name: "コタロウ", photo: { uri: "data:image/jpeg;base64,saved" } });
  });

  test("猫種を変えたときは、種類と「その他」の名前も一緒に送る", async () => {
    // ほかの端末で「その他」にしていた。猫種だけを送ると、名前が残ってデータベースに断られる
    serverRow = { ...serverRow, breed: "other", breed_other: "めずらしい猫" };

    await updatePet({ ...openedPet, breed: "abyssinian" }, [openedPet]);

    expect(mockUpdate).toHaveBeenCalledWith({ species: "cat", breed: "abyssinian", breed_other: null });
  });

  test("失敗した保存が届いていても、元に戻した入力を送り直す", async () => {
    const failedPet = { ...openedPet, name: "コタ" };
    serverRow.name = "コタ";

    await updatePet({ ...openedPet, coatColor: "茶トラ" }, [openedPet, failedPet]);

    expect(serverRow).toMatchObject({ name: "コタロ", coat_color: "茶トラ" });
  });
});
