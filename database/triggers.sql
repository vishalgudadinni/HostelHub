
USE hostel_management;

DELIMITER //

-- =========================================
-- TRIGGER 1: Check room capacity before inserting an allocation
-- =========================================

CREATE TRIGGER before_allocation_insert
BEFORE INSERT ON allocations
FOR EACH ROW
BEGIN
    DECLARE v_capacity INT DEFAULT NULL;
    DECLARE v_occupied INT DEFAULT NULL;
    DECLARE v_active_count INT DEFAULT 0;

    IF NEW.status = 'ACTIVE' THEN

        -- Get room capacity and current occupancy
        SELECT capacity, occupied_count
        INTO v_capacity, v_occupied
        FROM rooms
        WHERE room_id = NEW.room_id
        FOR UPDATE;

        -- Check whether the room exists
        IF v_capacity IS NULL THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Room does not exist';
        END IF;

        -- Check room capacity
        IF v_occupied >= v_capacity THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Room is already full';
        END IF;

        -- Check whether student already has an active allocation
        SELECT COUNT(*)
        INTO v_active_count
        FROM allocations
        WHERE student_id = NEW.student_id
          AND status = 'ACTIVE';

        IF v_active_count > 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Student already has an active allocation';
        END IF;

        -- Increase room occupancy
        UPDATE rooms
        SET occupied_count = occupied_count + 1
        WHERE room_id = NEW.room_id;

    END IF;
END//


-- =========================================
-- TRIGGER 2: Update occupancy when allocation status changes
-- =========================================

CREATE TRIGGER before_allocation_update
BEFORE UPDATE ON allocations
FOR EACH ROW
BEGIN
    DECLARE v_capacity INT DEFAULT NULL;
    DECLARE v_occupied INT DEFAULT NULL;
    DECLARE v_active_count INT DEFAULT 0;

    -- Prevent changing room or student in an existing allocation
    IF OLD.room_id <> NEW.room_id OR OLD.student_id <> NEW.student_id THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Create a new allocation to change rooms or students';
    END IF;

    -- ACTIVE to VACATED: decrease occupancy
    IF OLD.status = 'ACTIVE' AND NEW.status = 'VACATED' THEN

        UPDATE rooms
        SET occupied_count = occupied_count - 1
        WHERE room_id = OLD.room_id
          AND occupied_count > 0;

        IF ROW_COUNT() = 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Room occupancy count is inconsistent';
        END IF;

    END IF;

    -- VACATED to ACTIVE: check capacity and increase occupancy
    IF OLD.status = 'VACATED' AND NEW.status = 'ACTIVE' THEN

        SELECT capacity, occupied_count
        INTO v_capacity, v_occupied
        FROM rooms
        WHERE room_id = NEW.room_id
        FOR UPDATE;

        -- Check whether the room exists
        IF v_capacity IS NULL THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Room does not exist';
        END IF;

        -- Check room capacity
        IF v_occupied >= v_capacity THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Room is already full';
        END IF;

        -- Check whether student has another active allocation
        SELECT COUNT(*)
        INTO v_active_count
        FROM allocations
        WHERE student_id = NEW.student_id
          AND status = 'ACTIVE'
          AND allocation_id <> OLD.allocation_id;

        IF v_active_count > 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Student already has an active allocation';
        END IF;

        -- Increase room occupancy
        UPDATE rooms
        SET occupied_count = occupied_count + 1
        WHERE room_id = NEW.room_id;

    END IF;
END//

DELIMITER ;
